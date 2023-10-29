const extractSSEData = (input: string): string => {
    const messages = input.split('data: ');
    return messages.map(msg => msg.substring(0, msg.length - 2)).join('');
};

export default extractSSEData;