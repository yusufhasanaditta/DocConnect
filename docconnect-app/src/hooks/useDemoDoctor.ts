import { useCare } from '../context/careContext';
import { errorText } from '../lib/careErrors';
import { useLang } from './usePrefs';
import { useToast } from './useToast';

/** A demo has one visitor and often needs two doctors, one to send and one to
 *  answer. A real server refuses this sign-in. */
export const useDemoDoctor = () => {
  const { auth } = useCare();
  const { p } = useLang();
  const toast = useToast();
  return (id: string) => { auth('demo', { as: id }).catch((e) => toast(p(errorText(e)))); };
};
