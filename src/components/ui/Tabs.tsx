import React, { useState } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTab?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  defaultTab,
  onChange,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab || items[0]?.id);

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onChange?.(id);
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-4" role="tablist">
        {items.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => handleSelect(tab.id)}
            className={`pb-2.5 text-sm font-medium transition-colors relative ${
              activeTab === tab.id
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
            )}
          </button>
        ))}
      </div>
      <div className="pt-4" role="tabpanel">
        {items.find((item) => item.id === activeTab)?.content}
      </div>
    </div>
  );
};
