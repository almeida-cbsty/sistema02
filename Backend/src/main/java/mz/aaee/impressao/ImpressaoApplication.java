package mz.aaee.impressao;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ImpressaoApplication {

	public static void main(String[] args) {
		SpringApplication.run(ImpressaoApplication.class, args);
	}

}
