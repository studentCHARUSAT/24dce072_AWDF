import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AppointmentCard from './AppointmentCard';

const appointment = {
  appointmentNo: 'MS123',
  doctorName: 'Dr. Asha Mehta',
  date: '2026-04-15T00:00:00.000Z',
  timeSlot: '09:30',
  visitType: 'video',
  status: 'booked',
  fee: 400,
};

describe('AppointmentCard', () => {
  it('renders appointment details, formatted date, video tag, and cancellation callback', () => {
    const onCancel = vi.fn();
    render(<AppointmentCard {...appointment} onCancel={onCancel} />);

    expect(screen.getByText('15/04/2026')).toBeInTheDocument();
    expect(screen.getByText('Dr. Asha Mehta')).toBeInTheDocument();
    expect(screen.getByText('VIDEO')).toBeInTheDocument();
    expect(screen.getByText('₹400')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledWith('MS123');
  });

  it('does not show cancel for a completed appointment', () => {
    render(<AppointmentCard {...appointment} status="completed" />);
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    expect(screen.getByText('completed')).toHaveClass('status-green');
  });
});
