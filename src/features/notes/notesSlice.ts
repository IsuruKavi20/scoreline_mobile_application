import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

import { NOTE_MAX_LENGTH } from '../../config/env';

export const noteSchema = z.object({
  text: z.string().max(NOTE_MAX_LENGTH),
  /** Local file:// URI inside the app's private document directory. */
  photoUri: z
    .string()
    .startsWith('file://')
    .refine((u) => u.includes('/notes/') && !u.includes('..') && u.endsWith('.jpg'))
    .optional()
    // An invalid photo path drops only the photo, never the whole note.
    .catch(undefined),
  updatedAt: z.number(),
});
export const notesFileSchema = z.record(z.string().regex(/^\d+$/), noteSchema);

export type TeamNote = z.infer<typeof noteSchema>;

export interface NotesState {
  byTeamId: Record<string, TeamNote>;
}

export const initialNotesState: NotesState = { byTeamId: {} };

const notesSlice = createSlice({
  name: 'notes',
  initialState: initialNotesState,
  reducers: {
    noteSaved(state, action: PayloadAction<{ teamId: string; note: TeamNote }>) {
      state.byTeamId = { ...state.byTeamId, [action.payload.teamId]: action.payload.note };
    },
    noteDeleted(state, action: PayloadAction<string>) {
      const { [action.payload]: _removed, ...rest } = state.byTeamId;
      state.byTeamId = rest;
    },
    notesHydrated(_state, action: PayloadAction<Record<string, TeamNote>>) {
      return { byTeamId: action.payload };
    },
    notesReset() {
      return initialNotesState;
    },
  },
});

export const { noteSaved, noteDeleted, notesHydrated, notesReset } = notesSlice.actions;
export const notesReducer = notesSlice.reducer;

interface WithNotes {
  notes: NotesState;
}
export const selectNote = (teamId: string) => (s: WithNotes) => s.notes.byTeamId[teamId];
export const selectNotesCount = (s: WithNotes) => Object.keys(s.notes.byTeamId).length;
