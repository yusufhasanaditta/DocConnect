import { useRef, type ChangeEvent, type CSSProperties, type ReactNode } from 'react';
import { toThumbnail } from '../../lib/image';
import { useToast } from '../../hooks/useToast';

/** A button that opens the file picker and hands back a small data URL. */
const ImagePicker = ({
  label, width, height = width, onPick, className, style, children,
}: {
  label: string;
  width: number;
  height?: number;
  onPick: (dataUrl: string) => void;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const onChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      onPick(await toThumbnail(file, width, height));
    } catch {
      toast('That file could not be read. Try a JPG or PNG.');
    }
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*" hidden onChange={onChange} />
      <button type="button" className={className} style={style} aria-label={label} onClick={() => input.current?.click()}>
        {children}
      </button>
    </>
  );
};

export default ImagePicker;
