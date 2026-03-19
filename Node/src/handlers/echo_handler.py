from espinenode.handlers.base_handler import BaseHandler


class EchoHandler(BaseHandler):
    async def handle(self, payload: dict[str, ...]) -> None:
        print(f'Received payload: {payload}')

    async def stop(self) -> None:
        print('EchoHandler stopped')
