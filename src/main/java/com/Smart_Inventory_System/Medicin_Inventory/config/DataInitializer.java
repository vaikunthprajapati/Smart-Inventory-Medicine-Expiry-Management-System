package com.Smart_Inventory_System.Medicin_Inventory.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.Smart_Inventory_System.Medicin_Inventory.entity.UserAccount;
import com.Smart_Inventory_System.Medicin_Inventory.repository.UserAccountRepository;

@Configuration
public class DataInitializer {

    @Bean
    ApplicationRunner initializeUsers(UserAccountRepository repository, PasswordEncoder passwordEncoder) {
        return (ApplicationArguments arguments) -> {
            if (repository.findByUsername("admin").isEmpty()) {
                repository.save(new UserAccount("admin", passwordEncoder.encode("admin123"), "ADMIN"));
            }
        };
    }
}
