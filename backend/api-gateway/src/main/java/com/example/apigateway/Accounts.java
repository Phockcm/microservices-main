package com.example.apigateway;

import java.util.Locale;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.WebSession;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@RestController
@RequestMapping("/api/auth")
public class Accounts {
    record User(long id, String username, String fullName, String email, String phone, String role) {
        boolean staff() { return role.equals("Admin") || role.equals("Staff"); }
    }
    record Credentials(String identifier, String password) {}
    record Registration(String username, String fullName, String email, String phone, String password) {}
    private record Login(User user, String hash) {}

    private final JdbcTemplate db;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    public Accounts(JdbcTemplate db, @Value("${A1_ADMIN_PASSWORD:}") String password) {
        this.db = db;
        if (!password.isBlank() && find("admin") == null) {
            db.update("INSERT INTO accounts(username,full_name,password_hash,role) VALUES(?,?,?,?)",
                    "admin", "Quản trị A1", passwords.encode(password), "Admin");
        }
    }

    private Login find(String key) {
        return db.query("SELECT * FROM accounts WHERE username=? OR email=? OR phone=?", (r, i) ->
                new Login(new User(r.getLong("id"), r.getString("username"), r.getString("full_name"),
                        r.getString("email"), r.getString("phone"), r.getString("role")), r.getString("password_hash")),
                key, key, key).stream().findFirst().orElse(null);
    }

    private static String clean(String s) { return s == null ? "" : s.strip(); }

    private Mono<User> signIn(WebSession session, User user) {
        session.getAttributes().put("user", user);
        return session.changeSessionId().thenReturn(user);
    }

    @GetMapping("/me")
    public User me(WebSession session) { return session.getAttribute("user"); }

    @PostMapping("/logout")
    public Mono<Void> logout(WebSession session) { return session.invalidate(); }

    @PostMapping("/login")
    public Mono<User> login(@RequestBody Credentials in, WebSession session) {
        return Mono.fromCallable(() -> {
            Login login = find(clean(in.identifier()));
            if (login == null || in.password() == null || in.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
                    || !passwords.matches(in.password(), login.hash())) {
                throw new IllegalArgumentException("Thông tin đăng nhập chưa đúng.");
            }
            return login.user();
        }).subscribeOn(Schedulers.boundedElastic()).flatMap(user -> signIn(session, user));
    }

    @PostMapping("/register")
    public Mono<User> register(@RequestBody Registration in, WebSession session) {
        return Mono.fromCallable(() -> {
            String username = clean(in.username()).toLowerCase(Locale.ROOT);
            String email = clean(in.email()).toLowerCase(Locale.ROOT);
            String phone = clean(in.phone());
            String name = clean(in.fullName());
            if (!username.matches("[a-z][a-z0-9_.-]{2,49}") || !phone.matches("0[0-9]{9}")
                    || name.isEmpty() || name.length() > 120 || email.length() > 160
                    || (!email.isEmpty() && !email.matches("[^ @]+@[^ @]+[.][^ @]+"))
                    || clean(in.password()).length() < 8 || in.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
                throw new IllegalArgumentException("Tên đăng nhập bắt đầu bằng chữ, SĐT 10 số, mật khẩu từ 8 ký tự. Kiểm tra lại họ tên và email.");
            }
            db.update("INSERT INTO accounts(username,email,phone,full_name,password_hash) VALUES(?,?,?,?,?)",
                    username, email.isEmpty() ? null : email, phone, name, passwords.encode(in.password()));
            return find(username).user();
        }).subscribeOn(Schedulers.boundedElastic()).flatMap(user -> signIn(session, user));
    }

    @ExceptionHandler({DuplicateKeyException.class, IllegalArgumentException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String,String> error(Exception e) {
        return Map.of("message", e instanceof DuplicateKeyException ? "Tên đăng nhập, email hoặc SĐT đã được sử dụng." : e.getMessage());
    }
}
