package com.example.assignmentservice.client;

import com.example.assignmentservice.dto.DriverSummaryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class DriverClient {

    private final RestClient restClient;

    public DriverClient(
            RestClient.Builder builder,
            @Value("${services.driver.url}") String url
    ) {
        this.restClient = builder.baseUrl(url).build();
    }

    public DriverSummaryResponse getById(Long id) {
        return restClient.get()
                .uri("/api/drivers/{id}", id)
                .retrieve()
                .body(DriverSummaryResponse.class);
    }
}
