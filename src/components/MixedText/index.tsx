interface MixedTextProps {
  text: string;
}

const THAI_RUN = /([\u0E00-\u0E7F]+)/;

// The owner's note mixes Burmese or English with Thai; each Thai run gets lang="th" and the Thai font.
const MixedText = ({ text }: MixedTextProps) => {
  let offset = 0;

  return text.split(THAI_RUN).map((part) => {
    const key = `${offset}-${part}`;
    offset += part.length;

    return THAI_RUN.test(part) ? (
      <span key={key} className="font-thai font-medium" lang="th">
        {part}
      </span>
    ) : (
      part
    );
  });
};

export default MixedText;
