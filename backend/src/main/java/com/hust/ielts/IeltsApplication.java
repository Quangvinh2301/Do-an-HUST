package com.hust.ielts;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing(auditorAwareRef = "auditorAwareImpl")
public class IeltsApplication {

	public static void main(String[] args) {
		SpringApplication.run(IeltsApplication.class, args);
	}

}
