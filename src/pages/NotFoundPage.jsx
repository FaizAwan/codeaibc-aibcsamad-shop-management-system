import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="The page you are looking for does not exist." />
      <div className="card">
        <p>Check the menu on the left to find the module you need.</p>
        <Link to="/" className="btn btn-primary">Back to dashboard</Link>
      </div>
    </>
  );
}