package com.example.assignmentservice.client;

import com.example.assignmentservice.dto.DeliverySummaryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class DeliveryClient {

    private final RestClient restClient;

    public DeliveryClient(
            RestClient.Builder builder,
            @Value("${services.delivery.url}") String url
    ) {
        this.restClient = builder.baseUrl(url).build();
    }

    public DeliverySummaryResponse getById(Long id) {
        return restClient.get()
                .uri("/api/deliveries/{id}", id)
                .retrieve()
                .body(DeliverySummaryResponse.class);
    }
}
