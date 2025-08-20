import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

export default function Index() {
  // Since this is the School Quizzer app, redirect directly to login
  return <Navigate to="/login" replace />;
}
