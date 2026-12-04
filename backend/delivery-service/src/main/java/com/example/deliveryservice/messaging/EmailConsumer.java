package com.example.deliveryservice.messaging;

import com.example.deliveryservice.config.RabbitMQConfig;
import com.example.deliveryservice.dto.EmailMessage;
import com.example.deliveryservice.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void receiveMessage(EmailMessage message) throws InterruptedException {
        System.out.println("Consumer - Nhận Message JSON: " + message);
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());
        emailService.sendEmail(message);
    }
}
