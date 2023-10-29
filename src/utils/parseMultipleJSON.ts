const parseMultipleJSON = (input: string): any[] => {
    const pattern = /{[^}]*}/g;
    const jsonStrings = input.match(pattern);
    if (!jsonStrings) {
        return [];
    }
    const result = jsonStrings.map(jsonString => {
        try {
            const record = JSON.parse(jsonString);
            return record;
        } catch (error) {
            console.error('Failed to parse JSON string:', jsonString, error);
            return {};
        }
    }).filter(obj => Object.keys(obj).length > 0);
    return result;
};

export default parseMultipleJSON;