package com.projet.supadata.config;


import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Hetha ykhalI frontend Angular (localhost:4200) ykallem backend (localhost:8081).
        // Mouch kif kif port, donc browser yaamel controle CORS.
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:4200", "http://127.0.0.1:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*");
    }
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Hetha ykhalik taffichi tsawer via URL http://localhost:8081/uploads/...
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:/C:/PFE/uploads/");
    }
}


