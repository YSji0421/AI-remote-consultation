package com.example.aicounseling;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class AicounselingApplication {

    public static void main(String[] args) {
        SpringApplication.run(AicounselingApplication.class, args);
    }

}
