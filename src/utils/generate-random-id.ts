import { v4 as uuidv4 } from 'uuid';

const generateRandomId = () => {
  const uuid = uuidv4();
  const randomId = uuid.replace(/-/g, '');
  return randomId;
};

export default generateRandomId;