package com.projet.supadata.config;


import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Hetha ykhalik taffichi tsawer via URL http://localhost:8081/uploads/...
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:/C:/PFE/uploads/");
    }
}

