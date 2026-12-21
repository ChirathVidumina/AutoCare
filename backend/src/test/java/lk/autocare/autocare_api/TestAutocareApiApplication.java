package lk.autocare.autocare_api;

import org.springframework.boot.SpringApplication;

public class TestAutocareApiApplication {

	public static void main(String[] args) {
		SpringApplication.from(AutocareApiApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
