import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { PhotoUploader } from '../components/PhotoUploader';
import { MAX_PHOTO_BYTES } from '../lib/validatePhoto';

function Harness() {
  const [file, setFile] = useState<File | null>(null);
  return <PhotoUploader file={file} onChange={setFile} />;
}

describe('PhotoUploader (M1-04)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();
  });

  it('previews a valid image and revokes object URL on remove', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Choose from gallery') as HTMLInputElement;
    const validFile = new File(['abc'], 'flood.jpg', { type: 'image/jpeg' });

    fireEvent.change(input, { target: { files: [validFile] } });

    expect(screen.getByAltText(/Selected emergency photo: flood.jpg/i)).toBeInTheDocument();
    expect(screen.getByText('Photo is not sent with your report yet.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    expect(screen.queryByAltText(/Selected emergency photo/i)).not.toBeInTheDocument();
  });

  it('accepts exact 5 MB boundary and rejects > 5 MB', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Choose from gallery') as HTMLInputElement;

    const exactFile = new File([new Uint8Array(MAX_PHOTO_BYTES)], 'exact.png', {
      type: 'image/png',
    });
    fireEvent.change(input, { target: { files: [exactFile] } });
    expect(screen.getByAltText(/exact.png/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }));

    const overFile = new File([new Uint8Array(MAX_PHOTO_BYTES + 1)], 'huge.png', {
      type: 'image/png',
    });
    fireEvent.change(input, { target: { files: [overFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent('Photo must be 5 MB or smaller.');
  });

  it('rejects PDF, EXE, and empty files', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Choose from gallery') as HTMLInputElement;

    fireEvent.change(input, {
      target: { files: [new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' })] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Only JPG, PNG, or WEBP images are allowed.');

    fireEvent.change(input, {
      target: { files: [new File(['MZ'], 'app.exe', { type: 'application/x-msdownload' })] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Only JPG, PNG, or WEBP images are allowed.');

    fireEvent.change(input, {
      target: { files: [new File([], 'empty.jpg', { type: 'image/jpeg' })] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent('The selected file is empty.');
  });
});
