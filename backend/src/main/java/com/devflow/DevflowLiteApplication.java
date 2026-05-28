package com.devflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * DevFlow Lite – Main Application Entry Point
 *
 * Spring Boot auto-configuration scans all beans in com.devflow
 * and wires the entire application context.
 */
@SpringBootApplication
public class DevflowLiteApplication {

    public static void main(String[] args) {
        SpringApplication.run(DevflowLiteApplication.class, args);
    }
}
