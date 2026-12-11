package com.example.assignmentservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Quy trình 1: Nhận sự kiện tạo vận đơn từ Delivery Service
    public static final String DELIVERY_EXCHANGE = "delivery.exchange";
    public static final String ASSIGNMENT_QUEUE = "assignment.delivery.queue";
    public static final String DELIVERY_CREATED_ROUTING_KEY = "delivery.created";

    // Quy trình 2 (Lab 05): Phát sự kiện hoàn tất giao hàng sang Delivery & Driver Service
    public static final String ASSIGNMENT_EXCHANGE = "assignment.exchange";
    public static final String DELIVERY_COMPLETED_QUEUE = "delivery.completed.queue";
    public static final String DRIVER_COMPLETED_QUEUE = "driver.completed.queue";
    public static final String DELIVERY_COMPLETED_ROUTING_KEY = "delivery.completed";

    @Bean
    public DirectExchange deliveryExchange() {
        return new DirectExchange(DELIVERY_EXCHANGE, true, false);
    }

    @Bean
    public Queue assignmentQueue() {
        return new Queue(ASSIGNMENT_QUEUE, true);
    }

    @Bean
    public Binding assignmentBinding(Queue assignmentQueue, DirectExchange deliveryExchange) {
        return BindingBuilder.bind(assignmentQueue)
                .to(deliveryExchange)
                .with(DELIVERY_CREATED_ROUTING_KEY);
    }

    @Bean
    public DirectExchange assignmentExchange() {
        return new DirectExchange(ASSIGNMENT_EXCHANGE, true, false);
    }

    @Bean
    public Queue deliveryCompletedQueue() {
        return new Queue(DELIVERY_COMPLETED_QUEUE, true);
    }

    @Bean
    public Queue driverCompletedQueue() {
        return new Queue(DRIVER_COMPLETED_QUEUE, true);
    }

    @Bean
    public Binding deliveryCompletedBinding(Queue deliveryCompletedQueue, DirectExchange assignmentExchange) {
        return BindingBuilder.bind(deliveryCompletedQueue)
                .to(assignmentExchange)
                .with(DELIVERY_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public Binding driverCompletedBinding(Queue driverCompletedQueue, DirectExchange assignmentExchange) {
        return BindingBuilder.bind(driverCompletedQueue)
                .to(assignmentExchange)
                .with(DELIVERY_COMPLETED_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter jsonMessageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter);
        return template;
    }
}
