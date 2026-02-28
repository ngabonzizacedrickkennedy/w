package com.sheshape;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class SheShapeApplication {

	public static void main(String[] args) {
		SpringApplication.run(SheShapeApplication.class, args);
	}

}
