package com.example.assignmentservice.client;

import com.example.assignmentservice.dto.DriverSummaryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.List;

@Component
public class DriverClient {

    private final RestClient restClient;

    public DriverClient(
            RestClient.Builder builder,
            @Value("${services.driver.url}") String url
    ) {
        this.restClient = builder.baseUrl(url).build();
    }

    public boolean claim(Long id, Long deliveryId) {
        return Boolean.TRUE.equals(restClient.post().uri("/internal/drivers/{id}/deliveries/{deliveryId}", id, deliveryId)
                .retrieve().body(Boolean.class));
    }

    public void release(Long id, Long deliveryId) {
        restClient.delete().uri("/internal/drivers/{id}/deliveries/{deliveryId}", id, deliveryId)
                .retrieve().toBodilessEntity();
    }

    public String getInstance() {
        return restClient.get().uri("/api/drivers/instance").retrieve().body(String.class);
    }

    public DriverSummaryResponse getById(Long id) {
        return restClient.get()
                .uri("/api/drivers/{id}", id)
                .retrieve()
                .body(DriverSummaryResponse.class);
    }

    public List<DriverSummaryResponse> getAvailableDrivers() {
        try {
            List<DriverSummaryResponse> list = restClient.get()
                    .uri("/api/drivers?status=AVAILABLE")
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return list != null ? list : Collections.emptyList();
        } catch (Exception ex) {
            System.err.println("[DriverClient] Không thể lấy danh sách tài xế rảnh: " + ex.getMessage());
            return Collections.emptyList();
        }
    }
}
