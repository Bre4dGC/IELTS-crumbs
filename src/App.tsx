import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ChatPage } from './features/chat/ChatPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ListeningPage } from './features/listening/ListeningPage';
import { MockExamPage } from './features/mock-exam/MockExamPage';
import { ReadingPage } from './features/reading/ReadingPage';
import { SpeakingPage } from './features/speaking/SpeakingPage';
import { VocabPage } from './features/vocabulary/VocabPage';
import { WritingPage } from './features/writing/WritingPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="writing" element={<WritingPage />} />
          <Route path="speaking" element={<SpeakingPage />} />
          <Route path="reading" element={<ReadingPage />} />
          <Route path="listening" element={<ListeningPage />} />
          <Route path="vocabulary" element={<VocabPage />} />
          <Route path="mock-exam" element={<MockExamPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
