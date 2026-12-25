package com.mimibloom.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping(value = {"/calendar", "/diary", "/boutique", "/stats", "/settings"})
    public String forward() {
        return "forward:/index.html";
    }
}
