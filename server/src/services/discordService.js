const logger = require('../logger');

// Helper function to pause execution
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function sendUserWebhook(webhookUrl, item, keywordName, retryCount = 0) {
    if (!webhookUrl) return;

    const embed = {
        title: item.title,
        url: item.url,
        color: 0x14b8a6, // Teal color matching your brand
        fields: [
            { name: '💰 Price', value: `**${item.price}€**`, inline: true },
            { name: '🏷️ Brand', value: item.brand !== 'N/A' ? item.brand : 'Unbranded', inline: true },
            { name: '📏 Size', value: item.size !== 'N/A' ? item.size : 'No Size', inline: true },
            { name: '🎯 Tracker', value: `\`${keywordName}\``, inline: false }
        ],
        image: { url: item.imageUrl || item.image },
        footer: { text: 'gratte.sh • Vinted Monitor' },
        timestamp: new Date().toISOString()
    };

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: 'gratte.sh Monitor',
                embeds: [embed]
            })
        });

        if (!response.ok) {
            // Handle Discord Rate Limits
            if (response.status === 429) {
                if (retryCount >= 3) {
                    throw new Error(`Discord API 429: Max retries reached. Dropping message.`);
                }

                // Discord provides a 'Retry-After' header in seconds
                const retryAfterHeader = response.headers.get('Retry-After');
                let waitTimeMs = 1500; // Default fallback wait

                if (retryAfterHeader) {
                    waitTimeMs = parseFloat(retryAfterHeader) * 1000;
                } else {
                    // Sometimes Discord puts it in the JSON body instead
                    try {
                        const data = await response.json();
                        if (data.retry_after) {
                            // Depending on Discord API version, this can be seconds or ms
                            waitTimeMs = data.retry_after < 100 ? data.retry_after * 1000 : data.retry_after;
                        }
                    } catch (e) { /* ignore parse error */ }
                }

                // Add a small 100ms safety buffer
                waitTimeMs += 100;

                logger.warn(`[Discord] Rate limited (429). Pausing for ${waitTimeMs}ms... (Attempt ${retryCount + 1}/3)`);
                await sleep(waitTimeMs);

                // Recursively call the function again after waiting
                return sendUserWebhook(webhookUrl, item, keywordName, retryCount + 1);
            }

            throw new Error(`Discord API responded with status: ${response.status}`);
        }
    } catch (error) {
        logger.error(`[Discord] Failed to send webhook: ${error.message}`);
    }
}

async function sendTeaserWebhook(item) {
    // Teaser webhook logic goes here if needed later
}

module.exports = { sendUserWebhook, sendTeaserWebhook };