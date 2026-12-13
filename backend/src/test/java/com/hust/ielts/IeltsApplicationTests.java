package com.hust.ielts;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "IT_DB", matches = "true")
class IeltsApplicationTests {

	@Test
	void contextLoads() {
	}

}
