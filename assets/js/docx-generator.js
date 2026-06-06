(function () {
  const encoder = new TextEncoder();
  const crcTable = createCrcTable();

  function createMarkdownDocxBlob({ title, markdown }) {
    return createDocxBlob({
      title,
      blocks: markdownToBlocks(markdown),
    });
  }

  function downloadMarkdownAsDocx({ filename, title, markdown }) {
    const docxBlob = createDocxBlob({
      filename,
      title,
      blocks: markdownToBlocks(markdown),
    });
    downloadBlob(docxBlob, ensureDocxName(filename));
  }

  function downloadSectionsAsDocx({ filename, title, sections }) {
    const blocks = [{ type: "title", text: title }];

    sections.forEach((section) => {
      blocks.push({ type: "heading1", text: section.heading });
      String(section.body || "")
        .split("\n")
        .forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed) {
            blocks.push({ type: "paragraph", text: "" });
          } else {
            blocks.push({ type: section.code ? "code" : "paragraph", text: trimmed });
          }
        });
    });

    const docxBlob = createDocxBlob({ title, blocks });
    downloadBlob(docxBlob, ensureDocxName(filename));
  }

  async function downloadMarkdownUrlAsDocx({ url, filename, title, fallbackMarkdown }) {
    let markdown = fallbackMarkdown || `# ${title}\n\n개발 매뉴얼 내용을 불러오지 못했습니다.`;

    try {
      const response = await fetch(url);
      if (response.ok) {
        markdown = await response.text();
      }
    } catch (error) {
      console.warn("DOCX source markdown could not be loaded. Using fallback manual.", error);
    }

    downloadMarkdownAsDocx({ filename, title, markdown });
  }

  function markdownToBlocks(markdown) {
    const blocks = [];
    const lines = String(markdown).split(/\r?\n/);
    let inCode = false;

    lines.forEach((line) => {
      if (line.startsWith("```")) {
        inCode = !inCode;
        return;
      }

      if (inCode) {
        blocks.push({ type: "code", text: line || " " });
        return;
      }

      if (line.startsWith("# ")) {
        blocks.push({ type: "title", text: line.replace(/^#\s+/, "") });
        return;
      }

      if (line.startsWith("## ")) {
        blocks.push({ type: "heading1", text: line.replace(/^##\s+/, "") });
        return;
      }

      if (line.startsWith("### ")) {
        blocks.push({ type: "heading2", text: line.replace(/^###\s+/, "") });
        return;
      }

      if (line.trim() === "---") {
        blocks.push({ type: "paragraph", text: "" });
        return;
      }

      blocks.push({ type: "paragraph", text: line });
    });

    return blocks;
  }

  function createDocxBlob({ title, blocks }) {
    const files = {
      "[Content_Types].xml": contentTypesXml(),
      "_rels/.rels": relsXml(),
      "word/document.xml": documentXml(title, blocks),
      "word/styles.xml": stylesXml(),
    };

    return new Blob([createZip(files)], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
  }

  function documentXml(title, blocks) {
    const body = blocks.map(blockToXml).join("");

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${body}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`;
  }

  function blockToXml(block) {
    const text = escapeXml(block.text || "");
    const styleMap = {
      title: "Title",
      heading1: "Heading1",
      heading2: "Heading2",
      code: "Code",
      paragraph: "Normal",
    };
    const style = styleMap[block.type] || "Normal";
    const preserve = block.type === "code" ? ' xml:space="preserve"' : "";

    return `<w:p>
      <w:pPr><w:pStyle w:val="${style}"/></w:pPr>
      <w:r><w:t${preserve}>${text}</w:t></w:r>
    </w:p>`;
  }

  function stylesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="40"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="30"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="24"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Code">
    <w:name w:val="Code"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/></w:rPr>
  </w:style>
</w:styles>`;
  }

  function contentTypesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;
  }

  function relsXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
  }

  function createZip(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    Object.entries(files).forEach(([name, content]) => {
      const nameBytes = encoder.encode(name);
      const dataBytes = encoder.encode(content);
      const crc = crc32(dataBytes);
      const localHeader = localFileHeader(nameBytes, dataBytes, crc);
      const centralHeader = centralDirectoryHeader(nameBytes, dataBytes, crc, offset);

      localParts.push(localHeader, dataBytes);
      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = endOfCentralDirectory(Object.keys(files).length, centralSize, offset);

    return concatUint8Arrays([...localParts, ...centralParts, end]);
  }

  function localFileHeader(nameBytes, dataBytes, crc) {
    const header = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, dataBytes.length, true);
    view.setUint32(22, dataBytes.length, true);
    view.setUint16(26, nameBytes.length, true);
    view.setUint16(28, 0, true);
    header.set(nameBytes, 30);
    return header;
  }

  function centralDirectoryHeader(nameBytes, dataBytes, crc, offset) {
    const header = new Uint8Array(46 + nameBytes.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, 0, true);
    view.setUint16(14, 0, true);
    view.setUint32(16, crc, true);
    view.setUint32(20, dataBytes.length, true);
    view.setUint32(24, dataBytes.length, true);
    view.setUint16(28, nameBytes.length, true);
    view.setUint16(30, 0, true);
    view.setUint16(32, 0, true);
    view.setUint16(34, 0, true);
    view.setUint16(36, 0, true);
    view.setUint32(38, 0, true);
    view.setUint32(42, offset, true);
    header.set(nameBytes, 46);
    return header;
  }

  function endOfCentralDirectory(fileCount, centralSize, centralOffset) {
    const header = new Uint8Array(22);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(4, 0, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, fileCount, true);
    view.setUint16(10, fileCount, true);
    view.setUint32(12, centralSize, true);
    view.setUint32(16, centralOffset, true);
    view.setUint16(20, 0, true);
    return header;
  }

  function concatUint8Arrays(parts) {
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    const result = new Uint8Array(total);
    let offset = 0;
    parts.forEach((part) => {
      result.set(part, offset);
      offset += part.length;
    });
    return result;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let index = 0; index < bytes.length; index += 1) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[index]) & 0xff];
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createCrcTable() {
    const table = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      table[index] = value >>> 0;
    }
    return table;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function ensureDocxName(filename) {
    return String(filename || "api-manual.docx").replace(/\.[^.]+$/, "") + ".docx";
  }

  function escapeXml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  window.ApiUniverseDocx = {
    createMarkdownDocxBlob,
    downloadMarkdownAsDocx,
    downloadMarkdownUrlAsDocx,
    downloadSectionsAsDocx,
  };
})();
