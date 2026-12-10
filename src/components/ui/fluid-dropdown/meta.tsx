import React from "react";
import { FluidDropdownDemo } from "./FluidDropdownDemo";
import { fluidDropdownCode } from "./fluid-dropdown-code";
import { fluidDropdownUsage } from "./usage";
import { fluidDropdownInstall } from "./install";
import { ComponentItem } from "@/types/component";

export const meta: ComponentItem = {
  id: "fluid-dropdown",
  name: "Fluid Dropdown",
  element: <FluidDropdownDemo />,
  code: fluidDropdownCode,
  usage: fluidDropdownUsage,
  install: fluidDropdownInstall,
};
