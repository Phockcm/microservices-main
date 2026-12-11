package com.example.deliveryservice.scheduler;

import com.example.deliveryservice.entity.Delivery;
import com.example.deliveryservice.repository.DeliveryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Tác vụ định kỳ @Scheduled (Lab 05 - Câu C.4):
 * Định kỳ kiểm tra các đơn vận chuyển đang ở trạng thái PENDING chưa được điều phối
 * để ghi nhận nhật ký cảnh báo cho bộ phận điều phối.
 */
@Component
public class PendingDeliveryScheduler {

    private static final Logger log = LoggerFactory.getLogger(PendingDeliveryScheduler.class);
    private final DeliveryRepository deliveryRepository;

    public PendingDeliveryScheduler(DeliveryRepository deliveryRepository) {
        this.deliveryRepository = deliveryRepository;
    }

    @Scheduled(fixedRate = 300000, initialDelay = 15000)
    public void checkPendingDeliveries() {
        List<Delivery> pending = deliveryRepository.findByStatus("PENDING");
        if (!pending.isEmpty()) {
            log.info("[Scheduler] Hiện có {} đơn vận chuyển ở trạng thái PENDING chờ điều phối.", pending.size());
        }
    }
}
