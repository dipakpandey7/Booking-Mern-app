import fs from 'fs/promises';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export const extractTextFromPdf = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text || '';
};

export const detectDocumentType = (text) => {
  const lower = text.toLowerCase();

  if (
    lower.includes('flight') ||
    lower.includes('boarding pass') ||
    lower.includes('pnr') ||
    lower.includes('airline') ||
    lower.includes('departure') && lower.includes('arrival')
  ) {
    return 'flight';
  }

  if (
    lower.includes('hotel') ||
    lower.includes('check-in') ||
    lower.includes('check in') ||
    lower.includes('room type') ||
    lower.includes('accommodation')
  ) {
    return 'hotel';
  }

  if (
    lower.includes('train') ||
    lower.includes('railway') ||
    lower.includes('irctc')
  ) {
    return 'train';
  }

  if (lower.includes('bus') || lower.includes('coach')) {
    return 'bus';
  }

  return 'other';
};

export const parseExtractedDataFallback = (text, documentType) => {
  const data = {
    documentType,
    rawText: text.slice(0, 2000),
    passengerName: extractPattern(text, /(?:passenger|guest|name)[:\s]+([A-Za-z\s]+)/i),
    confirmationNumber: extractPattern(text, /(?:confirmation|booking|pnr|reference)[#:\s]*([A-Z0-9-]+)/i),
    departure: extractPattern(text, /(?:from|departure|origin)[:\s]+([A-Za-z\s,]+)/i),
    arrival: extractPattern(text, /(?:to|arrival|destination)[:\s]+([A-Za-z\s,]+)/i),
    date: extractPattern(text, /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/),
    time: extractPattern(text, /(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)/),
  };

  return data;
};

const extractPattern = (text, regex) => {
  const match = text.match(regex);
  return match ? match[1].trim().slice(0, 100) : '';
};
