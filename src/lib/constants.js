// Mirrors the canonical (Kannada) values used by the public chatbot —
// keep in sync with frontend/src/App.jsx's PANCHAYATS_KN / ISSUE_TYPES_KN.
export const PANCHAYATS = [
  'ಕೋಟೆ',
  'ಕುರ್ಕಾಲು',
  'ಬೆಳ್ಳೆ',
  'ಶಿರ್ವ',
  'ಮಜೂರು',
  'ಇನ್ನಂಜೆ',
  'ಬೆಳಪು',
  'ಕುತ್ಯಾರು',
  'ಮೂಡರಂಗಡಿ',
  'ಎಲ್ಲೂರು',
  'ತೆಂಕ',
  'ಪಡುಬಿದ್ರಿ',
  'ಹೆಜಮಾಡಿ',
  'ಪಲಿಮಾರು',
  'ಕಟಪಾಡಿ',
  'ಬಡ',
  'ಕಾಪು ಪುರಸಭೆ',
]

export const ISSUE_TYPES = [
  'ರಸ್ತೆ ಸಮಸ್ಯೆ',
  'ಕುಡಿಯುವ ನೀರು',
  'ವಿದ್ಯುತ್',
  'ಚರಂಡಿ / ಒಳಚರಂಡಿ',
  'ಆರೋಗ್ಯ',
  'ಶಿಕ್ಷಣ',
  'ಸ್ವಚ್ಛತೆ',
  'ಇತರೆ',
]

export const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
]

export const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
}
