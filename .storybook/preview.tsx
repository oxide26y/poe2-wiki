import type { Preview } from "@storybook/nextjs-vite";
import "../src/app/globals.css";

const preview: Preview = {
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    backgrounds: {
      default: "dark-fantasy",
      values: [
        { name: "dark-fantasy", value: "#080B10" },
        { name: "panel", value: "#10151C" },
      ],
    },
    layout: "padded",
  },
  decorators: [
    (Story) => (
      <div className="ds-theme min-h-screen bg-[var(--ds-bg-base)] p-6 text-[var(--ds-text-primary)] antialiased">
        <Story />
      </div>
    ),
  ],
};

export default preview;
