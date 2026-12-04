package com.example.deliveryservice.controller;

import com.example.deliveryservice.dto.EmailMessage;
import com.example.deliveryservice.messaging.EmailProducer;
import com.example.deliveryservice.service.EmailService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;
    @SuppressWarnings("unused")
    private final EmailService emailService;

    public AsyncDemoController(EmailProducer emailProducer, EmailService emailService) {
        this.emailProducer = emailProducer;
        this.emailService = emailService;
    }

    /**
     * Lab 04 - Câu A & Câu C:
     * POST http://localhost:8082/api/demo/order (không cần body)
     */
    @PostMapping("/order")
    public String createOrder() throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000); // Mô phỏng xử lý đơn hàng
        System.out.println("Lưu đơn hàng thành công");

        // emailService.sendEmail(); // comment không được xóa (Lab 04 - Câu C.9)
        emailProducer.sendMessage(new EmailMessage(
                "khachhang@a1express.vn",
                "Xác nhận đơn vận chuyển A1 Express",
                "Đơn hàng của bạn đã được tiếp nhận thành công."
        ));

        System.out.println("Trả Response cho Client");
        return "Đặt hàng thành công";
    }

    /**
     * Lab 04 - Câu C.14: Gửi và nhận Message dạng JSON từ RequestBody
     * POST http://localhost:8082/api/demo/email
     */
    @PostMapping("/email")
    public String sendCustomEmail(@RequestBody EmailMessage request) throws InterruptedException {
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        emailProducer.sendMessage(request);
        return "Đã đưa yêu cầu gửi Email JSON vào hàng đợi RabbitMQ";
    }
}
