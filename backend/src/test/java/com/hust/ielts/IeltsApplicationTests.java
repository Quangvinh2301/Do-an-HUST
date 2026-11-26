package com.hust.ielts;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class IeltsApplicationTests {

	@Test
	@EnabledIfEnvironmentVariable(named = "IT_DB", matches = "true")
	void contextLoads() {
	}

}
