import { Readable } from 'stream';
import { google } from 'googleapis';

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;
export const driveEnabled = !!(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_REFRESH_TOKEN);

let drive, folderId;
if (driveEnabled) {
  const oauth = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
  oauth.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });
  drive = google.drive({ version: 'v3', auth: oauth });
}

const FOLDER = 'Zawraa Writings';
async function folder() {
  if (folderId) return folderId;
  const { data } = await drive.files.list({
    q: `name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id)',
  });
  folderId = data.files[0]?.id || (await drive.files.create({
    requestBody: { name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }, fields: 'id',
  })).data.id;
  return folderId;
}

export async function uploadWriting(w) {
  const text = `${w.title}\n${w.authorName} | ${w.language}\n\n${w.body}`;
  const { data } = await drive.files.create({
    requestBody: {
      name: `${w.title} - ${w.authorName}`.replace(/[\r\n]+/g, ' '),
      mimeType: 'application/vnd.google-apps.document',   // Drive converts the text into a Google Doc
      parents: [await folder()],
    },
    media: { mimeType: 'text/plain', body: Readable.from([text]) },
    fields: 'id',
  });
  return data.id;
}