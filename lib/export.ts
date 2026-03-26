import { Document, Packer, Paragraph, TextRun } from "docx";
import saveAs from "file-saver";

export const exportToWord = async (text: string, title?: string) => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: text.split('\n').map(line =>
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                font: "Hind Siliguri",
                size: 24,
              }),
            ],
          })
        ),
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = title ? `${title}.docx` : `lekha_extract_${new Date().getTime()}.docx`;
  saveAs(blob, filename);
};
