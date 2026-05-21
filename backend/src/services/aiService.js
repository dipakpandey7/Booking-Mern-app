import fs from 'fs/promises';
import OpenAI from 'openai';
import config from '../config/env.js';
import {
  extractTextFromPdf,
  detectDocumentType,
  parseExtractedDataFallback,
} from './documentService.js';

let openai = null;

const getOpenAI = () => {
  if (!config.openaiApiKey || config.openaiApiKey === 'your_openai_api_key_here') {
    return null;
  }
  if (!openai) {
    openai = new OpenAI({ apiKey: config.openaiApiKey });
  }
  return openai;
};

export const extractBookingData = async (filePath, mimeType) => {
  let extractedText = '';

  if (mimeType === 'application/pdf') {
    extractedText = await extractTextFromPdf(filePath);
  }

  const client = getOpenAI();

  if (client) {
    try {
      if (mimeType.startsWith('image/')) {
        return await extractFromImage(client, filePath, mimeType);
      }
      return await extractFromText(client, extractedText);
    } catch (error) {
      console.error('AI extraction failed, using fallback:', error.message);
    }
  }

  const documentType = detectDocumentType(extractedText);
  const extractedData = parseExtractedDataFallback(extractedText, documentType);

  return {
    extractedText,
    extractedData,
    documentType,
    aiPowered: false,
  };
};

const extractFromImage = async (client, filePath, mimeType) => {
  const imageBuffer = await fs.readFile(filePath);
  const base64Image = imageBuffer.toString('base64');

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a travel document parser. Extract booking details from travel documents.
Return ONLY valid JSON with this structure:
{
  "documentType": "flight|hotel|train|bus|other",
  "passengerName": "",
  "confirmationNumber": "",
  "departure": "",
  "arrival": "",
  "destination": "",
  "startDate": "",
  "endDate": "",
  "startTime": "",
  "endTime": "",
  "airlineOrProvider": "",
  "flightOrTrainNumber": "",
  "hotelName": "",
  "roomType": "",
  "address": "",
  "notes": ""
}`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Extract all travel booking information from this document image.',
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
            },
          },
        ],
      },
    ],
    response_format: { type: 'json_object' },
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content || '{}';
  const extractedData = JSON.parse(content);

  return {
    extractedText: JSON.stringify(extractedData, null, 2),
    extractedData,
    documentType: extractedData.documentType || 'unknown',
    aiPowered: true,
  };
};

const extractFromText = async (client, text) => {
  if (!text || text.trim().length < 10) {
    throw new Error('Insufficient text extracted from document');
  }

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a travel document parser. Extract booking details from the provided text.
Return ONLY valid JSON with this structure:
{
  "documentType": "flight|hotel|train|bus|other",
  "passengerName": "",
  "confirmationNumber": "",
  "departure": "",
  "arrival": "",
  "destination": "",
  "startDate": "",
  "endDate": "",
  "startTime": "",
  "endTime": "",
  "airlineOrProvider": "",
  "flightOrTrainNumber": "",
  "hotelName": "",
  "roomType": "",
  "address": "",
  "notes": ""
}`,
      },
      {
        role: 'user',
        content: `Extract travel booking information from this document text:\n\n${text.slice(0, 8000)}`,
      },
    ],
    response_format: { type: 'json_object' },
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content || '{}';
  const extractedData = JSON.parse(content);
  const documentType = extractedData.documentType || detectDocumentType(text);

  return {
    extractedText: text,
    extractedData,
    documentType,
    aiPowered: true,
  };
};

export const generateItinerary = async (bookingsData) => {
  const client = getOpenAI();

  const combinedData = bookingsData.map((b, i) => ({
    document: i + 1,
    type: b.documentType,
    data: b.extractedData,
  }));

  if (client) {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert travel planner. Create a detailed, practical travel itinerary from booking documents.
Return ONLY valid JSON with this exact structure:
{
  "title": "Trip title",
  "destination": "Main destination city/country",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "summary": "2-3 sentence trip overview",
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "title": "Day title",
      "activities": [
        {
          "time": "09:00 AM",
          "title": "Activity name",
          "description": "Details",
          "location": "Location",
          "type": "flight|hotel|transport|activity|meal|other"
        }
      ],
      "notes": "Day-specific tips"
    }
  ],
  "travelTips": ["tip1", "tip2"],
  "packingList": ["item1", "item2"]
}`,
          },
          {
            role: 'user',
            content: `Create a comprehensive travel itinerary from these booking documents:\n${JSON.stringify(combinedData, null, 2)}`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 4000,
      });

      const content = response.choices[0]?.message?.content || '{}';
      return { ...JSON.parse(content), aiPowered: true };
    } catch (error) {
      console.error('AI itinerary generation failed:', error.message);
    }
  }

  return generateFallbackItinerary(combinedData);
};

const generateFallbackItinerary = (bookingsData) => {
  const firstBooking = bookingsData[0]?.data || {};
  const destination =
    firstBooking.destination ||
    firstBooking.arrival ||
    firstBooking.departure ||
    'Your Destination';

  const startDate = firstBooking.startDate || new Date().toISOString().split('T')[0];
  const endDate = firstBooking.endDate || startDate;

  const activities = bookingsData.flatMap((booking, idx) => {
    const data = booking.data || {};
    const items = [];

    if (data.documentType === 'flight' || booking.type === 'flight') {
      items.push({
        time: data.startTime || 'Morning',
        title: `Flight ${data.flightOrTrainNumber || ''}`.trim() || 'Flight',
        description: `${data.departure || ''} to ${data.arrival || ''}`.trim(),
        location: data.airlineOrProvider || 'Airport',
        type: 'flight',
      });
    }

    if (data.documentType === 'hotel' || booking.type === 'hotel') {
      items.push({
        time: '03:00 PM',
        title: `Check-in: ${data.hotelName || 'Hotel'}`,
        description: data.roomType || 'Hotel accommodation',
        location: data.address || destination,
        type: 'hotel',
      });
    }

    if (items.length === 0) {
      items.push({
        time: '10:00 AM',
        title: `Travel booking ${idx + 1}`,
        description: data.notes || 'Review your booking details',
        location: destination,
        type: 'activity',
      });
    }

    return items;
  });

  return {
    title: `Trip to ${destination}`,
    destination,
    startDate,
    endDate,
    summary: `Your personalized itinerary for ${destination}, compiled from ${bookingsData.length} booking document(s).`,
    days: [
      {
        day: 1,
        date: startDate,
        title: `Arrival in ${destination}`,
        activities,
        notes: 'Configure OPENAI_API_KEY for AI-powered detailed itineraries.',
      },
    ],
    travelTips: [
      'Keep digital and printed copies of all booking confirmations.',
      'Arrive at airports/stations at least 2 hours before departure.',
      'Check local weather and pack accordingly.',
    ],
    packingList: [
      'Passport/ID',
      'Booking confirmations',
      'Travel adapter',
      'Comfortable walking shoes',
    ],
    aiPowered: false,
  };
};

export const resetOpenAI = () => {
  openai = null;
};
