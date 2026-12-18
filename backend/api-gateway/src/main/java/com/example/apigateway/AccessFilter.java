package com.example.apigateway;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class AccessFilter implements GlobalFilter {
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        var request = exchange.getRequest();
        String path = request.getURI().getRawPath();
        boolean lookup = request.getMethod() == HttpMethod.GET && path.matches(
                "/api/(deliveries/track/[A-Za-z0-9-]+|drivers/(message|instance)|test/driver)");
        return exchange.getSession().flatMap(session -> {
            Accounts.User user = session.getAttribute("user");
            boolean staff = user != null && user.staff();
            boolean orders = path.equals("/api/deliveries") &&
                    (request.getMethod() == HttpMethod.GET || request.getMethod() == HttpMethod.POST);
            if (!staff && !lookup && !(orders && user != null)) {
                exchange.getResponse().setStatusCode(user == null ? HttpStatus.UNAUTHORIZED : HttpStatus.FORBIDDEN);
                return exchange.getResponse().setComplete();
            }
            var forwarded = request.mutate().headers(h -> {
                h.remove("Cookie");
                h.remove("X-Account-Id");
                if (!staff && user != null) h.set("X-Account-Id", Long.toString(user.id()));
            }).build();
            return chain.filter(exchange.mutate().request(forwarded).build());
        });
    }
}
