"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const specialty_routes_1 = __importDefault(require("./specialty.routes"));
const barber_routes_1 = __importDefault(require("./barber.routes"));
const appointment_routes_1 = __importDefault(require("./appointment.routes"));
const routes = (0, express_1.Router)();
routes.use('/auth', auth_routes_1.default);
routes.use('/specialties', specialty_routes_1.default);
routes.use('/barbers', barber_routes_1.default);
routes.use('/appointments', appointment_routes_1.default);
exports.default = routes;
//# sourceMappingURL=index.js.map