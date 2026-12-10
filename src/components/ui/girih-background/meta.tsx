import React from "react";
import { GirihBackgroundDemo } from "./GirihBackgroundDemo";
import { girihBackgroundCode } from "./girih-background-code";
import { girihBackgroundUsage } from "./usage";
import { girihBackgroundInstall } from "./install";
import { ComponentItem } from "@/types/component";

export const meta: ComponentItem = {
  id: "girih-background",
  name: "Girih Background",
  element: <GirihBackgroundDemo />,
  code: girihBackgroundCode,
  usage: girihBackgroundUsage,
  install: girihBackgroundInstall,
};
