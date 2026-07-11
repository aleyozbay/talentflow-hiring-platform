package com.smartict.hr.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;


@EnableJpaAuditing(auditorAwareRef = "auditorAware")
@SpringBootApplication(scanBasePackages = "com.smartict")
@EnableJpaRepositories(basePackages = "com.smartict.hr")   // <- ekledik
@EntityScan(basePackages = "com.smartict.hr")              // <- ekledik
public class SmartHrApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmartHrApplication.class, args);
	}
}