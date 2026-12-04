package com.example.deliveryservice.service;

import com.example.deliveryservice.dto.EmailMessage;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // @Async // comment không được xóa (Lab 04 - Câu C.8: RabbitMQ Listener đã chạy trên luồng riêng)
    public void sendEmail() throws InterruptedException {
        System.out.println("Bắt đầu gửi Email");
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công");
    }

    // @Async // comment không được xóa
    public void sendEmail(EmailMessage emailMessage) throws InterruptedException {
        System.out.println("Bắt đầu gửi Email tới: " + emailMessage.to());
        System.out.println("Tiêu đề: " + emailMessage.subject() + " | Nội dung: " + emailMessage.content());
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công tới: " + emailMessage.to());
    }
}
