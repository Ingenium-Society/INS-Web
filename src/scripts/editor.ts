// Shared coordinates and syntax colors for the SVG and the laptop display.
const source = `# Sensor readings
samples = [18, 23, 19]

def mean(data):
    return sum(data) / len(data)

result = mean(samples)
print("Average", result)`;

export function editor(value: number) {
  const lines = source.slice(0, Math.round(source.length * value / 100)).split('\n');
  const tokens = lines.flatMap((line, row) =>
    Array.from(line.matchAll(/#.*|"[^"]*"?|\w+|[^\s]/g), match => {
      const text = match[0];
      const color = text.startsWith('#') ? '#8faacd'
        : text.startsWith('"') ? '#9de6a6'
        : /^(def|return)$/.test(text) ? '#e19bff'
        : /^(mean|sum|len|print)$/.test(text) ? '#71e7ff'
        : /^\d/.test(text) ? '#ffc477' : '#f1f6ff';
      return { text, color, x: 94 + match.index * 28, y: 143 + row * 60 };
    }));
  return { tokens, x: 94 + lines[lines.length - 1].length * 28, y: 143 + (lines.length - 1) * 60 };
}
