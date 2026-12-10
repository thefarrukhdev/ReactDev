export const fluidDropdownUsage = `import { useState } from "react";
import { FluidDropdown } from "@/components/ui/fluid-dropdown";
import { Layers, Wand2, Sparkles, Box, Type } from "lucide-react";

export default function Example() {
  const [selected, setSelected] = useState("All Components");

  const categories = [
    { label: "All Components", value: "All Components", icon: <Layers className="w-3.5 h-3.5" /> },
    { label: "Animations", value: "Animations", icon: <Wand2 className="w-3.5 h-3.5" /> },
    { label: "Backgrounds", value: "Backgrounds", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Components", value: "Components", icon: <Box className="w-3.5 h-3.5" /> },
    { label: "Text Animations", value: "Text Animations", icon: <Type className="w-3.5 h-3.5" /> },
  ];

  return (
    <FluidDropdown
      items={categories}
      value={selected}
      onChange={setSelected}
      width="180px"
    />
  );
}
`;
