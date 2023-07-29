const formatDate = (date: Date) => {
    const timeString = date.toLocaleString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    const dateString: string = date.toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return `${timeString} ${dateString}`;
}

export default formatDate;