package com.flvjournal.subscription;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> subscribe(@Valid @RequestBody SubscriptionRequest request) {
        return Map.of("email", request.email(), "subscribedAt", Instant.now());
    }

    public record SubscriptionRequest(@NotBlank @Email String email) {}
}
