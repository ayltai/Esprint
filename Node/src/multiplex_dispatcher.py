from espinenode.command_dispatcher import CommandDispatcher

from espinenode.utils.queue import Queue


class MultiplexDispatcher(CommandDispatcher):
    receive_queues : Queue = Queue()

    async def consume(self, data: memoryview) -> None:
        await self.receive_queues.put(data)
