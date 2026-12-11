package com.example.driverservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String ASSIGNMENT_EXCHANGE = "assignment.exchange";
    public static final String DRIVER_COMPLETED_QUEUE = "driver.completed.queue";
    public static final String DELIVERY_COMPLETED_ROUTING_KEY = "delivery.completed";

    @Bean
    public DirectExchange assignmentExchange() {
        return new DirectExchange(ASSIGNMENT_EXCHANGE, true, false);
    }

    @Bean
    public Queue driverCompletedQueue() {
        return new Queue(DRIVER_COMPLETED_QUEUE, true);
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
}
