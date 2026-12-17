import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return {
      status: "ok",
      service: "fashion-commerce-api",
      timestamp: new Date().toISOString()
    };
  }
}
