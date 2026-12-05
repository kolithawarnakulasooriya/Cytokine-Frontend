export function semanticCheck(schemaRef: string, value: any) {
  if (schemaRef.endsWith('/ModelCatalog')) {
    if (
      value.default_model_id !== null &&
      !value.items.some((item: any) => item.id === value.default_model_id && item.available)
    ) {
      throw new Error('Catalog default must reference an available authorized model');
    }
  }
  if (schemaRef.endsWith('/AcceptedTurn')) {
    if (
      value.chat.id !== value.run.chat_id ||
      value.assistant_message.id !== value.run.assistant_message_id ||
      value.assistant_message.run_id !== value.run.id ||
      value.assistant_message.model_id !== value.run.model_id ||
      value.user_message.chat_id !== value.chat.id ||
      value.assistant_message.chat_id !== value.chat.id
    ) {
      throw new Error('Accepted turn identities do not agree');
    }
  }
}
