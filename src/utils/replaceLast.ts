const replaceLast = (input: string, searchValue: string, replaceValue: string) => {
    const position = input.lastIndexOf(searchValue);
    if (position === -1) {
      return input;
    }
    const prefix = input.slice(0, position);
    const suffix = input.slice(position + searchValue.length);
    return prefix + replaceValue + suffix;
}

export default replaceLast;